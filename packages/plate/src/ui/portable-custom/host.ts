/**
 * The page side of a Portable Custom Interaction's (Q-16) host: {@link hostFrame} runs one PCI in
 * its own sandboxed frame inside the island's stage, speaks the protocol of
 * `#plate/ui/portable-custom/protocol.ts` with the frame boot
 * (`#plate/ui/portable-custom/frame-boot.ts`), and tells the island what the PCI did. It holds no
 * React: the island (`#plate/ui/portable-custom/portable-custom.tsx`) calls it from an effect and
 * runs its teardown as the effect's cleanup.
 *
 * - **The frame.** One `iframe` per PCI, `sandbox="allow-scripts"` and never `allow-same-origin`, so
 *   its document's origin is opaque and the PCI's code reaches neither the page nor the host's
 *   origin, and one loading context per PCI holds its own AMD modules. Its `src` is the host's
 *   frame page with the frame's nonce as the fragment. It is `loading="lazy"`, so a frame far below
 *   the fold loads when the child nears it, and `referrerpolicy="no-referrer"`, so the PCI cannot
 *   read the page's address. Its `title` names it (WCAG 4.1.2), and its height is its `height`
 *   attribute, from the frame's own `ResizeObserver`, never an inline style.
 * - **Trust.** A message is acted on only when its `event.source` is this frame's `contentWindow` and
 *   it carries this frame's nonce ({@link checkedOf}); every message posted carries the nonce.
 * - **The type identifier.** The registered factory is chosen on the page by `factoryFor`
 *   (`#plate/pci/type-identifier.ts`), the rule's one source.
 * - **The response.** Each change the frame relays is read by the JSON binding against the response's
 *   declaration (`fromPciJson` in `#plate/pci/json.ts`) and handed to the island to hold as the
 *   response's value; the PCI is bound to the value the response holds when it is instantiated.
 * - **Teardown.** The island asks the PCI to complete, `oncompleted()` among it, and the frame is
 *   removed once the frame says it has, or after {@link completionGraceMs}. When React removes the
 *   island's markup with the frame inside, the frame boot completes the PCI on its own `pagehide`.
 * - **The page's version.** The frame's `src` is the host's frame page with that page's digest, as
 *   the host told the server, as its `digest` query parameter, so no cache keyed by URL hands the
 *   island another page, and its `load` carries the same digest, which the boot holds to its own.
 * - **Presence.** The frame posts `touched` on the child's input inside it, at most once per beacon
 *   period, and the island hands it the presence beacon (`touched`), whose own listeners are on the
 *   page's window alone, so a child working inside the PCI stays present.
 * - **Focus.** Mounting moves no focus. A frame that fails is removed, and when it held the focus the
 *   island is told, so it can take the focus rather than leave it on the page's body (WCAG 2.4.3).
 *   Tab moves into a running frame and out of it as the browser moves it; a PCI that keeps the
 *   focus inside its own frame is beyond the host's reach.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/iframe-embed-object.html#the-iframe-element
 */
import { Brand, Option, Result } from "effect";
import type {
  FrameFailure,
  FrameToPage,
  LocationFailure,
  PciFrameRoute,
  PinnedProperty,
  RouteFailure,
  ScriptUrl,
  ThrewFailure,
} from "#plate/pci/frame-protocol.ts";
import { placedRoute } from "#plate/pci/route.ts";
import { fromPciJson } from "#plate/pci/json.ts";
import type { PciBaseType } from "#plate/pci/json.ts";
import type { Declared, RecordDeclared } from "#plate/model/values.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import type { PciJson, PciJsonRefused } from "#plate/pci/json.ts";
import { factoryFor } from "#plate/pci/type-identifier.ts";
import type { FactoryChoice } from "#plate/pci/type-identifier.ts";
import { landHeight } from "#plate/ui/portable-custom/landing.ts";
import type {
  BoundConfiguration,
  Checked,
  FrameDigest,
  FrameNonce,
  PageLoad,
  PageMessage,
} from "#plate/ui/portable-custom/protocol.ts";
import type { PciFailureCause, UnparsedRoute } from "#plate/ui/portable-custom/failures.tsx";

/**
 * Where the PCI runs, as the host told the server: the URL of its frame page and that page's
 * digest (`FrameDigest` in `#plate/ui/portable-custom/protocol.ts`), the routes of the
 * modules the frame loads, in order, and the entry module's id when the PCI names one. Each URL
 * is absolute or relative to the page's base URL; {@link hostFrame} is handed the frame page's
 * URL parsed.
 */
export interface FrameFacts {
  readonly digest: FrameDigest;
  readonly entry?: string;
  readonly loader: string;
  readonly routes: readonly PciFrameRoute[];
}

/**
 * One PCI to host: where it runs, what it is, what its frame shows, and how its response is typed.
 */
export interface HostedPci {
  /**
   * The configuration it is handed, less `boundTo`, which {@link FrameEvents.bound} gives when
   * the frame is instantiated.
   */
  readonly configuration: Omit<BoundConfiguration, "boundTo">;
  readonly facts: FrameFacts;
  /**
   * The language and direction it stands in, each empty when nothing names one.
   */
  readonly placed: { readonly dir: string; readonly lang: string };
  readonly posted: Declared<PciBaseType> | RecordDeclared;
  /**
   * The HTML of the markup, and of each `template`'s content, as the page rendered them.
   */
  readonly source: { readonly markup: string; readonly templates: readonly string[] };
  /**
   * The frame's name, its `title`.
   */
  readonly title: string;
  /**
   * The element's `custom-interaction-type-identifier`, as written.
   */
  readonly typeIdentifier: string;
}

/**
 * What {@link hostFrame} tells the island, each when it happens.
 */
export interface FrameEvents {
  /**
   * Give the value the PCI is bound to, as the response holds it now: read when the frame is
   * instantiated.
   *
   * @returns The response's value in the Appendix C JSON binding.
   */
  readonly bound: () => PciJson;
  /**
   * Hear that the frame cannot serve the PCI, and that it is gone.
   *
   * @param failure Why, by its closed cause: the frame's, or the island's own choice of factory
   *   finding none.
   * @param focused Whether the frame held the focus when it went.
   */
  readonly failed: (failure: PciFailureCause, focused: boolean) => void;
  /**
   * Hear that the child's input reached the frame, at most once per beacon period: the child is
   * at the PCI, which the presence beacon counts as at the page (`usePresenceTouch` in
   * `#plate/ui/presence/beacon.ts`).
   */
  readonly touched: () => void;
  /**
   * Hear that the PCI is rendered in its frame, and how its factory was chosen.
   *
   * @param choice `exact` or `only`, by `factoryFor`.
   */
  readonly ready: (choice: Exclude<FactoryChoice, { readonly kind: "none" }>) => void;
  /**
   * Hear the PCI's response as the value its declaration types, each time the frame relays a
   * change, or why its JSON does not fit the declaration.
   *
   * @param value The value, or the refusal.
   */
  readonly response: (value: Result.Result<Value, PciJsonRefused>) => void;
}

/**
 * How long the teardown waits for the frame's `completed` reply before it removes the frame
 * anyway, in milliseconds: long enough for a PCI's `oncompleted` to run, short enough that a frame
 * whose script hangs does not stay.
 */
const completionGraceMs = 3000;

/**
 * A type with every property writable: an object built one optional key at a time, which then
 * stands as the read-only type.
 *
 * @template T The type.
 */
type Building<T> = { -readonly [K in keyof T]: T[K] };

/**
 * The query parameter the frame's `src` carries the digest of the frame page the host told the
 * island it serves in (`FrameDigest` in `#plate/ui/portable-custom/protocol.ts`).
 *
 * @constraint The frame page is one static document a host may cache (`framePage`), at the URL its
 *   facts name. With that URL alone, a cache would hand an island built with a new page the page it
 *   held before, the boot would refuse the island's `load` as stale, and a reload would meet the same
 *   cached page: a stale no reload clears (RED's B4). With the digest in the URL, the cache's key is
 *   the page the island's host served it with, so a new island fetches its own page and only an
 *   island older than the page the host serves is refused. A host serves the page at its URL whatever the
 *   query, as it serves any static file.
 */
const digestParameter = "digest";

/**
 * The part marker the frame carries.
 */
const framePart = "plate-portable-custom-frame";

/**
 * Brand a fresh UUID as a frame's nonce: Effect's unchecked constructor, used by
 * {@link drawNonce} alone.
 */
const nonceOf = Brand.nominal<FrameNonce>();

/**
 * Draw a frame's nonce: `crypto.randomUUID()`'s text, a fresh random string for each frame.
 *
 * @returns The nonce.
 */
const drawNonce = (): FrameNonce => nonceOf(crypto.randomUUID());

/**
 * An object whose keys are read one by one at this boundary: a frame's message before
 * {@link frameMessageOf} has read it.
 */
interface Fields {
  readonly [key: string]: unknown;
}

/**
 * Report whether a value is an object, so its keys can be read.
 *
 * @param node The value.
 * @returns Whether it is.
 */
const isObject = (node: unknown): node is Fields => typeof node === "object" && node !== null;

/**
 * Give a value as an object whose keys can be read, none where it is no object.
 *
 * @param node The value.
 * @returns The object, or `undefined`.
 */
const fieldsOf = (node: unknown): Fields | undefined => (isObject(node) ? node : undefined);

/**
 * Report whether a value is a string.
 *
 * @param node The value.
 * @returns Whether it is.
 */
const isString = (node: unknown): node is string => typeof node === "string";

/**
 * Report whether a value is a finite number.
 *
 * @param node The value.
 * @returns Whether it is.
 */
const isNumber = (node: unknown): node is number =>
  typeof node === "number" && Number.isFinite(node);

/**
 * Every property the frame's boot pins (`PinnedProperty` of `#plate/pci/frame-protocol.ts`), the
 * only ones an `unpinned` failure names.
 */
const pinnedProperties: Readonly<Record<PinnedProperty, true>> = {
  contain: true,
  "content-visibility": true,
  display: true,
  height: true,
  "margin-bottom": true,
  "margin-left": true,
  "margin-right": true,
  "margin-top": true,
  "max-height": true,
  "min-height": true,
  "offset-path": true,
  "overflow-y": true,
  "overscroll-behavior-x": true,
  position: true,
  rotate: true,
  scale: true,
  transform: true,
  translate: true,
  "writing-mode": true,
  zoom: true,
};

/**
 * Report whether a value is a property the frame's boot pins ({@link pinnedProperties}).
 *
 * @param node The value.
 * @returns Whether it is.
 */
const isPinnedProperty = (node: unknown): node is PinnedProperty =>
  isString(node) && Object.hasOwn(pinnedProperties, node);

/**
 * Report whether a value is a script's URL as the browser gives one for an error it does not
 * mask: a string with a colon, after a scheme ({@link ScriptUrl}).
 *
 * @param node The value.
 * @returns Whether it is.
 */
const isScriptUrl = (node: unknown): node is ScriptUrl => isString(node) && node.includes(":");

/**
 * Read an uncaught error's failure, unmasked: its message, its line and column, and the file it
 * was thrown in, which a masked error has none of, so a `threw` with no file is refused here as the
 * frame never posts one.
 *
 * @param node The failure's fields.
 * @returns The failure, built afresh of exactly its own fields; none where it is no `threw`.
 */
const threwOf = (node: Fields): ThrewFailure | undefined => {
  const { column, line, message, url } = node;

  return isString(message) && isScriptUrl(url) && isNumber(line) && isNumber(column)
    ? { cause: "threw", column, line, message, url }
    : undefined;
};

/**
 * How one closed cause, or one kind, is read: its fields, to the value of exactly its own, none
 * where they are not its.
 *
 * @template K The cause, or the kind.
 * @template A The value read.
 */
type Readers<K extends string, A> = { readonly [C in K]: (fields: Fields) => A | undefined };

/**
 * Read a value by the reader its tag names, none where the tag names no reader.
 *
 * @param readers The readers, by tag.
 * @param tag The tag, as the value wrote it.
 * @param fields The value's fields.
 * @returns The value, or `undefined`.
 */
const readBy = <K extends string, A>(
  readers: Readers<K, A>,
  tag: unknown,
  fields: Fields,
): A | undefined =>
  new Map<unknown, (fields: Fields) => A | undefined>(Object.entries(readers)).get(tag)?.(fields);

/**
 * Read a location's failure that names its module and its URL alone.
 *
 * @param cause The cause.
 * @returns Its reader.
 */
const urlFailure =
  (cause: "load" | "masked" | "undefined-module") =>
  ({ module: id, url }: Fields): LocationFailure | undefined =>
    isString(id) && isString(url) ? { cause, module: id, url } : undefined;

/**
 * The reader of each cause a location fails by.
 */
const locationReaders: Readers<LocationFailure["cause"], LocationFailure> = {
  load: urlFailure("load"),
  masked: urlFailure("masked"),
  threw: (fields) => {
    const thrown = threwOf(fields);
    const id = fields["module"];

    return thrown === undefined || !isString(id) ? undefined : { ...thrown, module: id };
  },
  timeout: ({ module: id, url, waitSeconds }) =>
    isString(id) && isString(url) && isNumber(waitSeconds)
      ? { cause: "timeout", module: id, url, waitSeconds }
      : undefined,
  "undefined-module": urlFailure("undefined-module"),
};

/**
 * Read how one location of a module failed, by its cause and what that cause names.
 *
 * @param node The value.
 * @returns The failure, built afresh of exactly its own fields; none where it is no
 *   `LocationFailure` of `#plate/pci/frame-protocol.ts`.
 */
const locationFailureOf = (node: unknown): LocationFailure | undefined => {
  const fields = fieldsOf(node);

  return fields === undefined ? undefined : readBy(locationReaders, fields["cause"], fields);
};

/**
 * Read a route's failure: the failures of the one or two locations it tried, each read by
 * {@link locationFailureOf}.
 *
 * @param node The failure's fields.
 * @returns The failure; none where its locations are not one or two location failures.
 */
const routeFailureOf = (node: Fields): RouteFailure | undefined => {
  const listed = node["locations"];

  if (!Array.isArray(listed)) {
    return undefined;
  }

  const read = listed.map((each: unknown) => locationFailureOf(each));
  const [first, second] = read;

  if (read.length === 1 && first !== undefined) {
    return { cause: "route", locations: [first] };
  }

  return read.length === 2 && first !== undefined && second !== undefined
    ? { cause: "route", locations: [first, second] }
    : undefined;
};

/**
 * The reader of each cause the frame fails by.
 */
const failureReaders: Readers<FrameFailure["cause"], FrameFailure> = {
  "anonymous-define": () => ({ cause: "anonymous-define" }),
  dependency: ({ from, module: id }) =>
    isString(from) && isString(id) ? { cause: "dependency", from, module: id } : undefined,
  masked: () => ({ cause: "masked" }),
  "no-instance": ({ typeIdentifier }) =>
    isString(typeIdentifier) ? { cause: "no-instance", typeIdentifier } : undefined,
  pins: () => ({ cause: "pins" }),
  rejected: ({ message }) =>
    message === undefined
      ? { cause: "rejected" }
      : isString(message)
        ? { cause: "rejected", message }
        : undefined,
  route: routeFailureOf,
  stale: ({ digest }) =>
    digest === undefined
      ? { cause: "stale" }
      : isString(digest)
        ? { cause: "stale", digest }
        : undefined,
  threw: threwOf,
  "undefined-entry": ({ module: id }) =>
    isString(id) ? { cause: "undefined-entry", module: id } : undefined,
  unpinned: ({ element, property }) =>
    (element === "body" || element === "root") && isPinnedProperty(property)
      ? { cause: "unpinned", element, property }
      : undefined,
};

/**
 * Read why the frame cannot serve the PCI, by its closed cause and what that cause names.
 *
 * @param node The value.
 * @returns The failure, built afresh of exactly its own fields; none where it is no
 *   `FrameFailure` of `#plate/pci/frame-protocol.ts`.
 */
const frameFailureOf = (node: unknown): FrameFailure | undefined => {
  const fields = fieldsOf(node);

  return fields === undefined ? undefined : readBy(failureReaders, fields["cause"], fields);
};

/**
 * The reader of each kind of message the frame sends, each given the message's nonce: the fields
 * the island reads of it, and a PCI's own values, a response or a state, as the frame's structured
 * clone gave them, for the JSON binding to read.
 *
 * @param nonce The message's nonce.
 * @returns The readers.
 */
const messageReaders = (nonce: string): Readers<FrameToPage["kind"], FrameToPage> => ({
  booted: () => ({ kind: "booted", nonce }),
  changed: ({ responseIdentifier, valid, value }) =>
    isString(responseIdentifier) && (valid === undefined || typeof valid === "boolean")
      ? { kind: "changed", nonce, responseIdentifier, valid, value }
      : undefined,
  completed: ({ response, state }) => ({ kind: "completed", nonce, response, state }),
  done: ({ response, state, status }) =>
    status === undefined || isString(status)
      ? { kind: "done", nonce, response, state, status }
      : undefined,
  failed: (fields) => {
    const failure = frameFailureOf(fields["failure"]);

    return failure === undefined ? undefined : { failure, kind: "failed", nonce };
  },
  height: ({ pixels }) => (isNumber(pixels) ? { kind: "height", nonce, pixels } : undefined),
  ready: ({ state }) => ({ kind: "ready", nonce, state }),
  registered: ({ typeIdentifiers }) => {
    const listed: readonly unknown[] = Array.isArray(typeIdentifiers) ? typeIdentifiers : [];
    const names = listed.filter((each) => isString(each));

    return Array.isArray(typeIdentifiers) && names.length === listed.length
      ? { kind: "registered", nonce, typeIdentifiers: names }
      : undefined;
  },
  touched: () => ({ kind: "touched", nonce }),
});

/**
 * Read a message the frame sends, by its kind and the fields the island reads of it, once, at the
 * page's `message` boundary: every message is built afresh of exactly its kind's fields
 * ({@link messageReaders}), so no handler reads a field the frame added or a value of another type
 * than its kind's.
 *
 * @param node The event's data.
 * @returns The message; none where it is no {@link FrameToPage}.
 */
const frameMessageOf = (node: unknown): FrameToPage | undefined => {
  const fields = fieldsOf(node);
  const nonce = fields?.["nonce"];

  return fields === undefined || !isString(nonce)
    ? undefined
    : readBy(messageReaders(nonce), fields["kind"], fields);
};

/**
 * Brand a message the check passed: Effect's unchecked constructor, used by {@link checkedOf}
 * alone.
 */
const checked = Brand.nominal<Checked<FrameToPage>>();

/**
 * Read a message event as one this frame sent: from its own `contentWindow`, a message of the
 * protocol ({@link frameMessageOf}), carrying its nonce. The one maker of a {@link Checked}
 * message.
 *
 * @param event The message event.
 * @param frame The frame.
 * @param nonce The frame's nonce.
 * @returns The message the island may act on; none for any other.
 */
const checkedOf = (
  event: MessageEvent,
  frame: HTMLIFrameElement,
  nonce: FrameNonce,
): Checked<FrameToPage> | undefined => {
  if (event.source === null || event.source !== frame.contentWindow) {
    return undefined;
  }

  const message = frameMessageOf(event.data);

  return message?.nonce === nonce ? checked(message) : undefined;
};

/**
 * Make a URL absolute against the page's base URL.
 *
 * @param url The URL as the host wrote it.
 * @returns The absolute URL, or `undefined` when the text is no URL.
 */
const absolute = (url: string): string | undefined => URL.parse(url, document.baseURI)?.href;

/**
 * Make a route's locations absolute, so the frame, whose base is its own page, loads what the
 * host meant. A location that is no URL is dropped, as if the module had none there: a fallback
 * dropped takes the primary's wait with it, so the primary then waits for its own script (R3 of
 * `#plate/pci/resolve.ts`). A route the host gave a location that leaves none is refused, so no
 * route whose every location is no URL stands as one with no location, which loads nothing and is
 * no failure in the frame.
 *
 * @param route The route as the host wrote it.
 * @returns The route with absolute locations, or its refusal, `unparsed-route`, naming its module
 *   and the locations as the host wrote them.
 */
const absoluteRoute = (route: PciFrameRoute): Result.Result<PciFrameRoute, UnparsedRoute> =>
  Option.match(
    placedRoute(route, (url) => Option.fromUndefinedOr(absolute(url))),
    {
      onNone: () =>
        Result.fail({
          cause: "unparsed-route",
          locations:
            route.kind === "primary"
              ? [route.primary]
              : route.kind === "fallback"
                ? [route.fallback]
                : [route.primary, route.fallback],
          module: route.id,
        }),
      onSome: (placed) => Result.succeed(placed),
    },
  );

/**
 * The fields of a pointer event the island reads to hand a release on to the frame.
 */
export type HeardRelease = Pick<
  PointerEvent,
  "clientX" | "clientY" | "isPrimary" | "pointerId" | "pointerType" | "type"
>;

/**
 * Host one PCI in its own sandboxed frame, appended to `stage`: build the frame, accept its
 * messages by source and nonce, send it the PCI's content and routes once it has booted, choose
 * the factory once its modules registered, bind the response, follow its height and tell the
 * island what the PCI does; and give the teardown, which asks the PCI to complete and removes the
 * frame once it has, or after {@link completionGraceMs}.
 *
 * @param stage The element the frame stands in, which holds nothing else.
 * @param page The frame page's URL, absolute: the `loader` of the PCI's facts.
 * @param pci What the PCI is and where it runs.
 * @param events What the island hears.
 * @returns The teardown.
 */
export const hostFrame = (
  stage: HTMLElement,
  page: URL,
  pci: HostedPci,
  events: FrameEvents,
): (() => void) => {
  const parsed = Result.all(pci.facts.routes.map(absoluteRoute));

  if (Result.isFailure(parsed)) {
    events.failed(parsed.failure, false);

    return () => {};
  }

  const routes = parsed.success;
  const nonce = drawNonce();
  const frame = stage.ownerDocument.createElement("iframe");
  const listening = new AbortController();
  const source = new URL(page);
  let chosen: Exclude<FactoryChoice, { readonly kind: "none" }> | undefined;
  let closing = false;
  let removed = false;
  let grace: ReturnType<typeof setTimeout> | undefined;

  /**
   * Post a message to the frame. The target origin is `"*"`: the frame's origin is opaque, so
   * nothing else matches.
   *
   * @param message The message, carrying the nonce.
   */
  const tell = (message: PageMessage): void => {
    frame.contentWindow?.postMessage(message, "*");
  };

  /**
   * Remove the frame and stop listening, once.
   */
  const remove = (): void => {
    if (removed) {
      return;
    }

    removed = true;
    clearTimeout(grace);
    listening.abort();
    frame.remove();
  };

  /**
   * Give up on the PCI: remove its frame, and tell the island why, with whether the frame held the
   * focus.
   *
   * @param failure Why, by its closed cause.
   */
  const fail = (failure: PciFailureCause): void => {
    const focused = frame.ownerDocument.activeElement === frame;

    remove();
    events.failed(failure, focused);
  };

  /**
   * Choose the factory once the modules registered, and tell the frame to instantiate it with the
   * configuration and the response bound; or give up when none serves.
   *
   * @param typeIdentifiers What the modules registered, in order.
   */
  const choose = (typeIdentifiers: readonly string[]): void => {
    const choice = factoryFor(pci.typeIdentifier, typeIdentifiers);

    if (choice.kind === "none") {
      fail({
        cause: "no-factory",
        registered: typeIdentifiers,
        typeIdentifier: pci.typeIdentifier,
      });

      return;
    }

    chosen = choice;
    tell({
      configuration: {
        ...pci.configuration,
        boundTo: { [pci.configuration.responseIdentifier]: events.bound() },
      },
      kind: "instantiate",
      nonce,
      state: undefined,
      typeIdentifier: choice.typeIdentifier,
    });
  };

  /**
   * Act on a message that passed the check.
   *
   * @param message The message.
   */
  const accept = (message: Checked<FrameToPage>): void => {
    switch (message.kind) {
      case "booted": {
        const load: Building<PageLoad> = {
          digest: pci.facts.digest,
          dir: pci.placed.dir,
          kind: "load",
          lang: pci.placed.lang,
          markup: pci.source.markup,
          nonce,
          ratio: devicePixelRatio,
          routes,
          templates: pci.source.templates,
          title: pci.title,
        };

        if (pci.facts.entry !== undefined) {
          load.entry = pci.facts.entry;
        }

        tell(load);
        break;
      }
      case "registered": {
        choose(message.typeIdentifiers);
        break;
      }
      case "ready": {
        if (chosen !== undefined) {
          events.ready(chosen);
        }

        break;
      }
      case "changed": {
        if (!closing) {
          events.response(fromPciJson(message.value, pci.posted));
        }

        break;
      }
      case "completed": {
        if (closing) {
          remove();
        }

        break;
      }
      case "height": {
        landHeight(frame, message.pixels, Math.max(0, Math.ceil(message.pixels)), (landing) => {
          tell({ ...landing, nonce });
        });
        break;
      }
      case "failed": {
        fail(message.failure);
        break;
      }
      case "touched": {
        events.touched();
        break;
      }
      case "done": {
        if (!closing) {
          events.response(fromPciJson(message.response, pci.posted));
        }

        break;
      }
    }
  };

  source.searchParams.set(digestParameter, pci.facts.digest);
  source.hash = nonce;
  frame.dataset["slot"] = framePart;
  frame.loading = "lazy";
  frame.referrerPolicy = "no-referrer";
  frame.title = pci.title;
  frame.setAttribute("sandbox", "allow-scripts");
  frame.ownerDocument.defaultView?.addEventListener(
    "message",
    (event: MessageEvent) => {
      const message = checkedOf(event, frame, nonce);

      if (message !== undefined) {
        accept(message);
      }
    },
    { signal: listening.signal },
  );
  /**
   * Hand the frame a release the page heard: a pointer let go or cancelled outside the frame,
   * which the frame cannot hear, in the frame's client coordinates.
   *
   * @param event The pointer event.
   */
  const forward = (event: HeardRelease): void => {
    const box = frame.getBoundingClientRect();

    tell({
      isPrimary: event.isPrimary,
      kind: "release",
      nonce,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      type: event.type === "pointercancel" ? "pointercancel" : "pointerup",
      x: event.clientX - box.left - frame.clientLeft,
      y: event.clientY - box.top - frame.clientTop,
    });
  };

  for (const type of ["pointerup", "pointercancel"] as const) {
    frame.ownerDocument.addEventListener(type, forward, {
      capture: true,
      signal: listening.signal,
    });
  }

  frame.src = source.href;
  stage.append(frame);

  return () => {
    if (closing || removed) {
      return;
    }

    closing = true;

    if (chosen === undefined || frame.contentWindow === null) {
      remove();

      return;
    }

    grace = setTimeout(remove, completionGraceMs);
    tell({ kind: "complete", nonce });
  };
};
