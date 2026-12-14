/**
 * The frames' watch (`#specimen/ui/frame-watch.ts`) in the suites' Chrome: each frame's coverage
 * is its own, however the frames beside it start and leave. Two sandboxed frames of one module
 * live at once, one leaves, and the other runs on: a block both ran reads as run, and the block
 * neither ran as unrun (RED's probe, 2026-11-29, which read the block both ran as unrun in 4 runs
 * of 4 while every frame shared one renderer); a frame made as another leaves, before a third
 * leaves, keeps what it runs after; and a frame pointed at another document while its first
 * document's coverage is untaken fails the reader, by name, rather than read as having run and
 * applied nothing there (RED's `renavb` and `renavcss`, 2026-11-29: the first document went
 * unread and unreported, so a style past the floor that a frame wrote before it navigated passed
 * the floor).
 *
 * @module
 */
import { mkdtemp, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { Server } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { watchedChromeFor } from "#specimen/ui/chrome.ts";
import type { FrameWatchFailure } from "#specimen/ui/frame-watch.ts";

/**
 * The module each frame runs: it posts that it ran, runs one branch in the frame `?b` alone, and
 * posts again each time the host sends it `late`.
 */
const moduleSource = `window.addEventListener("message", (event) => {
  if (event.data === "late") {
    parent.postMessage("late-ran:" + location.search, "*");
  }
});
if (location.search === "?b") {
  parent.postMessage("only-b", "*");
}
parent.postMessage("ran:" + location.search, "*");
`;

/**
 * The frame page: the module alone, its origin opaque, as a PCI's frame's is.
 */
const framePage = '<!doctype html><script src="/module.js"></script>';

/**
 * A frame page that runs the module and writes a style past the floor, `text-box-trim`, which the
 * floor's Safari lacks, on an element of its own.
 */
const styledPage =
  '<!doctype html><div id="d">x</div><script src="/module.js"></script><script>document.querySelector("#d").style.setProperty("text-box-trim", "trim-both");</script>';

/**
 * A frame page that runs the module through a redirect, `/hop.js` to `/module.js`: Chrome names the
 * script by the address it asked for, whose response, the redirect, has no body to read.
 */
const hopPage = '<!doctype html><script src="/hop.js"></script>';

/**
 * The host page: it makes a sandboxed frame of the module by name, of the frame page or another
 * (`watchMade`), resolves once a frame has posted a message (`watchHeard`), and sends a frame
 * `late` (`watchSendLate`).
 */
const host = `<!doctype html><body><script>
window.watchPosts = [];
window.watchWaiting = [];
addEventListener("message", (event) => {
  window.watchPosts.push(String(event.data));
  for (const each of window.watchWaiting) each();
});
window.watchHeard = (message) => new Promise((done) => {
  const check = () => { if (window.watchPosts.includes(message)) done(); };
  window.watchWaiting.push(check);
  check();
});
window.watchMade = (name, page) => {
  const frame = document.createElement("iframe");
  frame.sandbox = "allow-scripts";
  frame.src = "/" + page + ".html?" + name;
  frame.id = name;
  document.body.append(frame);
};
window.watchSendLate = (name) => document.getElementById(name).contentWindow.postMessage("late", "*");
</script></body>`;

/**
 * Each page and script the host page and its frames load, by path; the module at any other.
 */
const served: ReadonlyMap<string, { readonly body: string; readonly type: string }> = new Map([
  ["/", { body: host, type: "text/html" }],
  ["/hop.html", { body: hopPage, type: "text/html" }],
  ["/frame.html", { body: framePage, type: "text/html" }],
  ["/styled.html", { body: styledPage, type: "text/html" }],
]);

/**
 * The address a server listening on a port of its own gives.
 */
const ListeningAddress = Schema.Struct({ port: Schema.Number });

/**
 * Serve {@link served} over HTTP on a port of the loopback's own, closed with the scope, and
 * `/hop.js` as a redirect to the module: each response one Chrome took from the network, as a
 * harness's server's are.
 *
 * @returns The server's origin.
 */
const serving = Effect.flatMap(
  Effect.acquireRelease(
    Effect.callback<Server>((resume) => {
      const server = createServer((request, response) => {
        const { pathname } = new URL(request.url ?? "/", "http://127.0.0.1");
        const file = served.get(pathname) ?? { body: moduleSource, type: "text/javascript" };

        response.writeHead(
          pathname === "/hop.js" ? 302 : 200,
          pathname === "/hop.js" ? { location: "/module.js" } : { "content-type": file.type },
        );
        response.end(pathname === "/hop.js" ? "" : file.body);
      });

      server.listen(0, "127.0.0.1", () => {
        resume(Effect.succeed(server));
      });
    }),
    (server) =>
      Effect.callback<undefined>((resume) => {
        server.close(() => {
          resume(Effect.undefined);
        });
        server.closeAllConnections();
      }),
  ),
  (server) =>
    Effect.map(
      Effect.orDie(Schema.decodeUnknownEffect(ListeningAddress)(server.address())),
      ({ port }) => `http://127.0.0.1:${String(port)}`,
    ),
);

declare global {
  interface Window {
    /**
     * Resolve once a frame of the host page has posted the message.
     */
    watchHeard: (message: string) => Promise<void>;
    /**
     * Make a sandboxed frame of the module, its id and its URL's query the name, of the page
     * `/<page>.html`.
     */
    watchMade: (name: string, page: string) => void;
    /**
     * Send the frame of the name `late`.
     */
    watchSendLate: (name: string) => void;
  }
}

/**
 * The page's steps in a life of its frames, run in the host page.
 */
type Steps = (names: { readonly late: string }) => Promise<void>;

/**
 * What the frames' watch read of one thing, or why it could not.
 */
type Reading = { readonly lost: readonly string[] } | { readonly read: readonly string[] };

/**
 * What the frames' watch read of a life of the module's frames.
 */
interface Read {
  /**
   * The origin the pages were served at.
   */
  readonly origin: string;
  /**
   * The CSS past the floor the frames applied.
   */
  readonly styles: Reading;
  /**
   * Each block of the module no frame ran, from its opening.
   */
  readonly unrun: Reading;
}

/**
 * A read of the watch's, or the loss it failed on.
 *
 * @param read The read.
 * @returns What it read, or why it could not.
 */
const readingOf = (read: Effect.Effect<readonly string[], FrameWatchFailure>) =>
  Effect.match(read, {
    onFailure: ({ reason }): Reading => ({ lost: reason.split("; ") }),
    onSuccess: (value): Reading => ({ read: value }),
  });

/**
 * Live the module's frames in a Chrome of its own, and give what its watch read of them.
 *
 * @param steps What the host page does with its frames.
 * @param late The frame sent `late` at the end.
 * @returns What the watch read.
 */
const readAfter = (steps: Steps, late: string) =>
  Effect.scoped(
    Effect.gen(function* lived() {
      const chrome = watchedChromeFor((_step, cause) => cause);
      const origin = yield* serving;
      const folder = yield* Effect.promise(() => mkdtemp(path.join(tmpdir(), "frame-watch-")));
      const script = path.join(folder, "module.js");

      yield* Effect.promise(() => writeFile(script, moduleSource));

      const browser = yield* Effect.orDie(chrome.browser);
      const context = yield* Effect.orDie(
        chrome.context(browser, { viewport: { height: 600, width: 800 } }),
      );

      const page = yield* Effect.orDie(chrome.page(context));

      yield* Effect.promise(async () => {
        await page.goto(`${origin}/`);
        await page.evaluate(steps, { late });
      });

      const unrun = yield* readingOf(
        Effect.map(
          chrome.frames.unrunModuleBlocks({
            id: "the watch's module",
            script: pathToFileURL(script),
          }),
          (blocks) => blocks.map((block) => block.slice(block.indexOf("⟨"))),
        ),
      );
      const styles = yield* readingOf(chrome.frames.stylesPastFloor());

      return { origin, styles, unrun } satisfies Read;
    }),
  );

/**
 * The losses a read failed on, none where it read.
 *
 * @param reading The read.
 * @returns Its losses.
 */
const lostIn = (reading: Reading): readonly string[] => ("lost" in reading ? reading.lost : []);

/**
 * The loss a frame pointed at the frame page `?a` before its first document was taken fails the
 * reader on.
 *
 * @param origin The origin the pages were served at.
 * @returns The loss.
 */
const navigatedLoss = (origin: string): string =>
  `a frame of ${origin}/ went from its document to ${origin}/frame.html?a before that document's coverage was taken`;

/**
 * The block of the module only the frame `?b` runs.
 */
const onlyB = `⟨{
  parent.postMessage("only-b", "*");
}⟩`;

describe("the frames' watch", () => {
  it.effect("keeps a live frame's coverage whole when another frame of the module leaves", () =>
    Effect.gen(function* sibling() {
      const read = yield* readAfter(async ({ late }) => {
        window.watchMade("a", "frame");
        window.watchMade("c", "frame");
        await window.watchHeard("ran:?a");
        await window.watchHeard("ran:?c");
        document.querySelector("#a")?.remove();
        window.watchSendLate(late);
        await window.watchHeard(`late-ran:?${late}`);
      }, "c");

      assert.deepStrictEqual(
        read.unrun,
        { read: [onlyB] },
        "the frame c ran the top level and its listener, and no frame ran b's branch",
      );
    }),
  );

  it.effect("keeps a frame made as another leaves, when a third leaves after it starts", () =>
    Effect.gen(function* overlapping() {
      const read = yield* readAfter(async ({ late }) => {
        window.watchMade("a", "frame");
        window.watchMade("c", "frame");
        await window.watchHeard("ran:?a");
        await window.watchHeard("ran:?c");
        document.querySelector("#a")?.remove();
        window.watchMade("b", "frame");
        document.querySelector("#c")?.remove();
        await window.watchHeard("ran:?b");
        window.watchSendLate(late);
        await window.watchHeard(`late-ran:?${late}`);
      }, "b");

      assert.deepStrictEqual(
        read.unrun,
        { read: [] },
        "the frame b ran every block: the top level, its own branch and its listener",
      );
    }),
  );

  it.effect(
    "fails the reader on a frame pointed at another document before its first was taken",
    () =>
      Effect.gen(function* renavigated() {
        const read = yield* readAfter(async ({ late }) => {
          window.watchMade("b", "frame");
          await window.watchHeard("ran:?b");
          document.querySelector<HTMLIFrameElement>("#b")?.setAttribute("src", "/frame.html?a");
          await window.watchHeard("ran:?a");
          window.watchSendLate(late);
          await window.watchHeard("late-ran:?a");
        }, "b");

        assert.include(
          lostIn(read.unrun),
          navigatedLoss(read.origin),
          "b's branch ran in the frame's first document, which no take read, so no block reads as unrun",
        );
      }),
  );

  it.effect(
    "fails the floor's CSS read on a frame pointed at another document before its first was taken",
    () =>
      Effect.gen(function* restyled() {
        const read = yield* readAfter(async ({ late }) => {
          window.watchMade("s", "styled");
          await window.watchHeard("ran:?s");
          document.querySelector<HTMLIFrameElement>("#s")?.setAttribute("src", "/frame.html?a");
          await window.watchHeard("ran:?a");
          window.watchSendLate(late);
          await window.watchHeard("late-ran:?a");
        }, "s");

        assert.include(
          lostIn(read.styles),
          navigatedLoss(read.origin),
          "the style past the floor the frame's first document wrote went unread, so the floor's read fails rather than pass",
        );
      }),
  );

  it.effect("fails the reader on a frame whose session ends with its document untaken", () =>
    Effect.gen(function* untaken() {
      const read = yield* readAfter(async ({ late }) => {
        window.watchMade("a", "frame");
        await window.watchHeard("ran:?a");
        document.body.innerHTML = "";
        window.watchMade(late, "frame");
        await window.watchHeard(`ran:?${late}`);
      }, "c");

      assert.include(
        lostIn(read.unrun),
        `a document of a frame of ${read.origin}/ at ${read.origin}/frame.html?a went before its coverage was taken`,
        "a frame taken out by innerHTML, which no pause of the watch's stops, leaves untaken",
      );
    }),
  );

  it.effect("fails the reader on a script whose source it could not read", () =>
    Effect.gen(function* unread() {
      const read = yield* readAfter(async () => {
        window.watchMade("g", "hop");
        await window.watchHeard("ran:?g");
      }, "g");
      const unreadLoss = `the source of ${read.origin}/hop.js could not be read`;

      assert.deepStrictEqual(
        lostIn(read.unrun).map((loss) => loss.slice(0, unreadLoss.length)),
        [unreadLoss],
        "the script's response was a redirect, with no body, so its coverage is no module's that the watch can name",
      );
    }),
  );
});
