/**
 * The host page of every Alpha PCI harness (`#specimen/alpha/pci-host.ts`): plate's island's side
 * of the frame protocol (`#plate/ui/portable-custom/protocol.ts` in plate), as one module every
 * harness's page loads, so each PCI's suite runs its frame under one host. {@link Window.pciHost}
 * makes the sandboxed frame with its nonce, answers its `booted` with the item's content and routes
 * and its `registered` with the factory and configuration it is given, lands each height it posts
 * as plate's island does (`landHeight`, plate's own function, which the page holds as
 * `window.landHeight`), hands it a pointer let go or cancelled outside it (`release`, as plate's
 * frame host's `forward` does), and keeps every message it posts, in order.
 *
 * It also keeps, for a suite that waits on a response, a log of the frame's relay: a listener in
 * capture, installed before the host's own, notes each change ahead of the relay, and one after it
 * notes whether the relay gave it on in that same task ({@link PciHost.relayOf}); and the nonces of
 * the harness's marks the frame posts (`markOf` in `#specimen/alpha/delivered.ts`).
 *
 * A browser module: the page loads it, its types stripped (`#specimen/alpha/served.ts`). It imports
 * types alone. Node never imports it.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */

/**
 * How the host lays its frame out: its width, in CSS pixels, and the least height it gives it, 0
 * for none, the frame then taking the height it posts.
 */
export interface FrameLayout {
  readonly leastHeight: number;
  readonly width: number;
}

/**
 * One route of the PCI's modules as the frame protocol carries it, each location an absolute URL.
 */
export interface StartRoute {
  readonly fallback?: { readonly location: string; readonly primaryWaitSeconds: number };
  readonly id: string;
  readonly primary?: string;
}

/**
 * What the host starts a frame with: the frame page's digest, the island's content (markup,
 * templates, routes, entry, language, direction and title), the factory and configuration it
 * instantiates, the state it restores (none for `undefined`), and the frame's layout.
 */
export interface HostStart {
  readonly configuration: {
    readonly boundTo: Readonly<Record<string, unknown>>;
    readonly contextVariables: Readonly<Record<string, never>>;
    readonly properties: Readonly<Record<string, string>>;
    readonly responseIdentifier: string;
    readonly status: string;
    readonly templateVariables: Readonly<Record<string, never>>;
  };
  readonly digest: string;
  readonly dir: string;
  readonly entry?: string;
  readonly lang: string;
  readonly layout: FrameLayout;
  readonly markup: string;
  readonly routes: readonly StartRoute[];
  readonly state?: unknown;
  readonly templates: readonly string[];
  readonly title: string;
  readonly typeIdentifier: string;
}

/**
 * A change the frame posted, as the relay log keeps it: its value, written as JSON, and whether the
 * host's relay gave it on in the task that brought it.
 */
interface Change {
  readonly relayed: boolean;
  readonly value: string;
}

/**
 * Why a response was not relayed, as {@link PciHost.relayOf} gives it: a change the relay did not
 * give on in its task, or the mark that came before any change to the response wanted, with the
 * last change heard, none where none was.
 */
export type NotRelayedOf =
  | { readonly change: string; readonly way: "in the task" }
  | { readonly change: string | null; readonly way: "before the mark" };

/**
 * The host, as the harness drives it in the page.
 */
export interface PciHost {
  /**
   * Ask the frame to complete, and give the `completed` it answers with.
   */
  readonly complete: () => Promise<unknown>;
  /**
   * Every message the frame posted since it was started, in order.
   */
  readonly messages: () => readonly unknown[];
  /**
   * How many changes the frame posted since it was started: the place a {@link relayOf} after a
   * gesture starts from.
   */
  readonly changeCount: () => number;
  /**
   * Settle once the frame's relay has given `wanted` on, as a change at or past the place `from`
   * among the changes; or say why it did not: a change at or past it the relay did not give on in
   * its task, or the harness's mark carrying `mark` came first.
   */
  readonly relayOf: (wanted: string, mark: string, from: number) => Promise<NotRelayedOf | null>;
  /**
   * Make a fresh frame and start it, settling on its `ready` or `failed`.
   */
  readonly start: (start: HostStart) => Promise<unknown>;
  /**
   * Give the frame a width, in CSS pixels, only once it next posts the harness's mark: a host
   * whose layout reaches the frame late.
   */
  readonly widenLate: (pixels: number) => void;
}

declare global {
  interface Window {
    /**
     * Plate's `landHeight`, as the page's first script writes its source text, plate's way for a
     * page that stands in for its island (`#plate/ui/portable-custom/landing.ts`).
     */
    readonly landHeight: (
      frame: HTMLIFrameElement,
      pixels: number,
      written: number,
      tell: (message: Readonly<Record<string, unknown>>) => void,
    ) => void;
    /**
     * The host ({@link PciHost}).
     */
    pciHost: PciHost;
  }
}

/**
 * The frame the host holds, its nonce, the messages it posted, the changes of its relay log, the
 * marks it posted, the width it takes late, and the completion waited for; none before the first
 * start.
 */
interface Held {
  readonly changes: Change[];
  completed: ((message: unknown) => void) | null;
  readonly frame: HTMLIFrameElement;
  readonly marks: Set<string>;
  readonly messages: Readonly<Record<string, unknown>>[];
  readonly nonce: string;
  readonly settle: (message: unknown) => void;
  readonly start: HostStart;
  widening: number | null;
}

/**
 * Install the host in the page: its listeners, and the state of the frame it holds, kept in this
 * call alone.
 *
 * @returns The host.
 */
const installed = (): PciHost => {
  let held: Held | null = null;

  /**
   * The listeners waiting on the relay log, each told after every change or mark heard.
   */
  const relayWaits = new Set<() => void>();

  /**
   * Tell every wait on the relay log that it moved.
   */
  const relayMoved = (): void => {
    for (const wait of relayWaits) {
      wait();
    }
  };

  /**
   * Post a message to the frame, with its nonce.
   *
   * @param message The message.
   */
  const post = (message: Readonly<Record<string, unknown>>): void => {
    if (held !== null) {
      held.frame.contentWindow?.postMessage({ ...message, nonce: held.nonce }, "*");
    }
  };

  /**
   * Read a message the window heard as one of the held frame's: an object it posted, carrying its
   * nonce, or the harness's mark it posted, which carries none of the host's.
   *
   * @param event The event.
   * @returns The message as a record, none where it is no message of the frame's.
   */
  const frameMessageOf = (event: MessageEvent): Readonly<Record<string, unknown>> | null => {
    const data: unknown = event.data;

    return held === null ||
      event.source !== held.frame.contentWindow ||
      typeof data !== "object" ||
      data === null
      ? null
      : Object.fromEntries(Object.entries(data));
  };

  /**
   * The changes among the held frame's messages, in order.
   *
   * @param frame The held frame.
   * @returns Its changes.
   */
  const changesOf = (frame: Held): readonly Readonly<Record<string, unknown>>[] =>
    frame.messages.filter((each) => each["kind"] === "changed");

  let arriving: { readonly count: number; readonly value: string } | null = null;

  window.addEventListener(
    "message",
    (event) => {
      const message = frameMessageOf(event);

      if (message === null || held === null) {
        return;
      }

      if (message["kind"] === "harness-mark" && typeof message["nonce"] === "string") {
        held.marks.add(message["nonce"]);

        if (held.widening !== null) {
          held.frame.setAttribute("width", String(held.widening));
          held.widening = null;
        }

        relayMoved();
      } else if (message["nonce"] === held.nonce && message["kind"] === "changed") {
        arriving = { count: changesOf(held).length, value: JSON.stringify(message["value"]) };
      }
    },
    { capture: true },
  );

  /**
   * Answer one message of the held frame's, as plate's island does, and keep it.
   *
   * @param event The event.
   */
  const answer = (event: MessageEvent): void => {
    const message = frameMessageOf(event);
    const ours = held;

    if (message === null || ours === null || message["nonce"] !== ours.nonce) {
      return;
    }

    const { start } = ours;

    ours.messages.push(message);

    switch (message["kind"]) {
      case "booted": {
        post({
          digest: start.digest,
          dir: start.dir,
          kind: "load",
          lang: start.lang,
          markup: start.markup,
          ratio: devicePixelRatio,
          routes: start.routes,
          templates: start.templates,
          title: start.title,
          ...(start.entry === undefined ? {} : { entry: start.entry }),
        });
        break;
      }
      case "registered": {
        post({
          configuration: start.configuration,
          kind: "instantiate",
          state: start.state,
          typeIdentifier: start.typeIdentifier,
        });
        break;
      }
      case "height": {
        const pixels = Number(message["pixels"]);

        window.landHeight(ours.frame, pixels, Math.max(start.layout.leastHeight, pixels), post);
        break;
      }
      case "ready":
      case "failed": {
        ours.settle(message);
        break;
      }
      case "completed": {
        ours.completed?.(message);
        ours.completed = null;
        break;
      }
      default: {
        break;
      }
    }
  };

  window.addEventListener("message", answer);

  window.addEventListener("message", () => {
    if (arriving === null || held === null) {
      return;
    }

    const relayed = changesOf(held);

    held.changes.push({
      relayed:
        relayed.length === arriving.count + 1 &&
        JSON.stringify(relayed.at(-1)?.["value"]) === arriving.value,
      value: arriving.value,
    });
    arriving = null;
    relayMoved();
  });

  for (const type of ["pointerup", "pointercancel"] as const) {
    document.addEventListener(
      type,
      (event) => {
        if (held === null) {
          return;
        }

        const box = held.frame.getBoundingClientRect();

        post({
          isPrimary: event.isPrimary,
          kind: "release",
          pointerId: event.pointerId,
          pointerType: event.pointerType,
          type: event.type,
          x: event.clientX - box.left - held.frame.clientLeft,
          y: event.clientY - box.top - held.frame.clientTop,
        });
      },
      { capture: true },
    );
  }

  return {
    changeCount: () => held?.changes.length ?? 0,
    complete: () =>
      new Promise((settle) => {
        if (held !== null) {
          held.completed = settle;
        }

        post({ kind: "complete" });
      }),
    messages: () => held?.messages ?? [],
    relayOf: (wanted, mark, from) =>
      new Promise((resolve) => {
        const settled = (): boolean => {
          if (held === null) {
            return false;
          }

          const since = held.changes.slice(from);
          const lost = since.find((change) => !change.relayed);

          if (lost !== undefined) {
            resolve({ change: lost.value, way: "in the task" });

            return true;
          }

          if (since.at(-1)?.value === wanted) {
            resolve(null);

            return true;
          }

          if (held.marks.has(mark)) {
            resolve({ change: since.at(-1)?.value ?? null, way: "before the mark" });

            return true;
          }

          return false;
        };
        const heard = (): void => {
          if (settled()) {
            relayWaits.delete(heard);
          }
        };

        if (!settled()) {
          relayWaits.add(heard);
        }
      }),
    start: (start) =>
      new Promise((settle) => {
        held?.frame.remove();

        const frame = document.createElement("iframe");
        const nonce = crypto.randomUUID();

        held = {
          changes: [],
          completed: null,
          frame,
          marks: new Set(),
          messages: [],
          nonce,
          settle,
          start,
          widening: null,
        };
        frame.setAttribute("sandbox", "allow-scripts");
        frame.setAttribute("title", start.title);
        frame.setAttribute("width", String(start.layout.width));

        if (start.layout.leastHeight > 0) {
          frame.setAttribute("height", String(start.layout.leastHeight));
        }

        frame.style.border = "0";
        frame.style.display = "block";
        frame.src = `/frame.html#${encodeURIComponent(nonce)}`;
        document.body.append(frame);
      }),
    widenLate: (pixels) => {
      if (held !== null) {
        held.widening = pixels;
      }
    },
  };
};

window.pciHost = installed();
